/* CappySimSwarm – kwestie Kapi. To skrypt z wyzwalaczami, nie sztuczna inteligencja: działa offline i jest przewidywalny.
   Każda kwestia: at = krok lekcji, when(x) = warunek (opcjonalnie), mood, pl, en. Mówi pierwsza pasująca z danej listy.
   x: { r: wynik tej rundy, r1, r2, r3, r4, skipped, warned, best: długość najkrótszej drogi } */
(function (G) {
'use strict';
const C = G.CSW = G.CSW || {}, rate = r => r ? r.seeds / r.min : 0;
const LINES = [
  { at: 'lobby', mood: 'happy', pl: 'Cześć, jestem Kapi. Mam problem wielkości kapibary: tysiąc nasion i zero rąk. Zeskanujcie kod, a zostaniecie mrówkami.', en: 'Hi, I’m Kapi. I have a capybara-sized problem: a thousand seeds and no hands. Scan the code and you will become ants.' },
  { at: 'tut', mood: 'calm', pl: 'Jest tylko jedna zasada: niesiesz nasiono, zostawiasz zapach. To wszystko.', en: 'There is only one rule: when you carry a seed, you leave a scent. That’s all.' },
  { at: 'a1', when: x => x.r && x.r.trail && x.r.trail.len <= x.r.trail.best * 1.15, mood: 'wow', pl: 'Patrzę na całą łąkę i widzę drogę. Prawie najkrótszą z możliwych! Kto ją zaplanował?', en: 'I can see the whole meadow, and there is a road on it. Almost the shortest one possible! Who planned it?' },
  { at: 'a1', when: x => x.r && x.r.trail, mood: 'wow', pl: 'Patrzę na całą łąkę i widzę drogę. Nikt z was nie znał mapy. Kto zaplanował tę drogę?', en: 'I can see the whole meadow, and there is a road on it. None of you knew the map. Who planned this road?' },
  { at: 'a1', mood: 'calm', pl: 'Drogi jeszcze nie widać, ale nasiona już tu są. Skąd mrówki wiedziały, dokąd iść?', en: 'There is no road yet, but the seeds are here. How did the ants know where to go?' },
  { at: 'vote2', mood: 'happy', pl: 'Ja widzę wszystko z góry! Pozwólcie mi rządzić. Będę mówić wszystkim naraz, dokąd iść. Zgoda?', en: 'I can see everything from up here! Let me be in charge. I will tell everyone at once where to go. Deal?' },
  { at: 'a2', when: x => rate(x.r2) > rate(x.r1), mood: 'happy', pl: 'Hmm, tym razem się udało. Ciekawe, co by było z trzema setkami mrówek.', en: 'Hmm, it worked this time. I wonder what would happen with three hundred ants.' },
  { at: 'a2', mood: 'sad', pl: 'Jeden głos, a każda mrówka jest w innym miejscu. Chyba jestem lepszą kapibarą niż królową.', en: 'One voice, but every ant is in a different place. I think I make a better capybara than a queen.' },
  { at: 'rules', when: x => x.skipped, mood: 'sulky', pl: 'Nie chcecie, żebym rządziła? Dobrze. To napiszcie mrówkom zasady, a ja już nic nie mówię.', en: 'You don’t want me in charge? Fine. Then write rules for the ants, and I won’t say another word.' },
  { at: 'rules', mood: 'calm', pl: 'Napiszcie mrówkom zasady. Ja już nic nie mówię.', en: 'Write rules for the ants. I won’t say another word.' },
  { at: 'a3', when: x => x.r1 && rate(x.r3) > rate(x.r1), mood: 'wow', pl: 'Kolonia działała sama i zebrała więcej niż w rundzie pierwszej. Która reguła była najważniejsza?', en: 'The colony ran by itself and gathered more than in round one. Which rule mattered most?' },
  { at: 'a3', mood: 'calm', pl: 'Kolonia działała sama, ale zebrała mniej niż w rundzie pierwszej. Czego zabrakło w regułach?', en: 'The colony ran by itself but gathered less than in round one. What was missing from the rules?' },
  { at: 'vote4', mood: 'calm', pl: 'Idę na spacer po łące. Chcecie mnie o czymś ostrzec?', en: 'I’m going for a walk across the meadow. Is there anything you want to warn me about?' },
  { at: 'a4', when: x => x.warned, mood: 'happy', pl: 'Uf, prawie nadepnęłam na waszą drogę. Dobrze, że mnie ostrzegliście. Co by się stało bez ostrzeżenia?', en: 'Phew, I almost stepped on your road. Good thing you warned me. What would have happened without the warning?' },
  { at: 'a4', when: x => x.r && x.r.dip && x.r.dip.after >= x.r.dip.before * .85, mood: 'wow', pl: 'Przepraszam, to moje łapy! Droga zniknęła, a potem wróciła. Kto wydał polecenie, żeby ją odbudować?', en: 'Sorry, those were my paws! The road vanished and then came back. Who gave the order to rebuild it?' },
  { at: 'a4', mood: 'sad', pl: 'Przepraszam, to moje łapy! Kolonia jeszcze się nie pozbierała. Czego potrzebuje, żeby wrócić do formy?', en: 'Sorry, those were my paws! The colony has not recovered yet. What does it need to get back in shape?' },
  { at: 'book', when: x => x.skipped, mood: 'calm', pl: 'Zapiszmy, co wiemy. I ciekawe, co by było, gdybym jednak rządziła?', en: 'Let’s write down what we know. And I wonder: what if I had been in charge after all?' },
  { at: 'book', mood: 'happy', pl: 'Myślałam, że kolonia potrzebuje szefowej. A najlepiej poszło, gdy szefowa zeszła z drogi. Zapiszmy, co wiemy.', en: 'I thought a colony needs a boss. It worked best when the boss got out of the way. Let’s write down what we know.' }
];
/** Dodatkowe zdania na przycisk „Kapi, powiedz coś”. */
const MORE = [
  { mood: 'calm', pl: 'Jedna mrówka widzi kilka centymetrów. A kolonia znajduje jedzenie sto metrów dalej.', en: 'A single ant sees a few centimetres. Yet a colony finds food a hundred metres away.' },
  { mood: 'calm', pl: 'Kto z was choć raz poszedł za cudzym zapachem? A kto zostawił swój?', en: 'Who followed someone else’s scent at least once? And who left their own?' },
  { mood: 'happy', pl: 'Podobne algorytmy układają trasy kurierów i szukają dróg w sieciach. Nazywają się algorytmami mrówkowymi.', en: 'Similar algorithms plan courier routes and find paths in networks. They are called ant colony algorithms.' },
  { mood: 'calm', pl: 'Gdzie jeszcze ludzie tworzą ścieżki, których nikt nie narysował? Popatrzcie na trawnik przy szkole.', en: 'Where else do people make paths that nobody drew? Look at the lawn near your school.' },
  { mood: 'wow', pl: 'W mrowisku jest królowa, ale ona nie wydaje poleceń. Składa jaja!', en: 'There is a queen in the nest, but she gives no orders. She lays eggs!' }
];
const QUESTIONS = [
  { k: 'bio', pl: ['Biologia', 'Skąd mrówka wie, dokąd iść, skoro nie widzi jedzenia?'], en: ['Biology', 'How does an ant know where to go when it cannot see the food?'] },
  { k: 'inf', pl: ['Informatyka', 'Która prosta reguła dała największy efekt dla całej kolonii?'], en: ['Computer science', 'Which simple rule had the biggest effect on the whole colony?'] },
  { k: 'spo', pl: ['Społeczeństwo', 'Kiedy grupa ludzi radzi sobie bez szefa, a kiedy go potrzebuje?'], en: ['Society', 'When can a group of people manage without a boss, and when does it need one?'] }
];
/** Kwestia do danego kroku albo null; brak kwestii nigdy nie zatrzymuje lekcji. */
function line(at, x) { for (const l of LINES) if (l.at === at) { try { if (!l.when || l.when(x || {})) return l; } catch (e) { /* zły warunek = kwestia pominięta */ } } return null; }
const say = l => l ? C.getLang() === 'en' ? l.en : l.pl : '';
C.kapi = { LINES, MORE, QUESTIONS, line, say, rate };
})(typeof window !== 'undefined' ? window : globalThis);
