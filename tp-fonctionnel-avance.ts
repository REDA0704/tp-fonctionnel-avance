//====Partie-1====

//Exercice 1.1

const student:Student = {
  name: "Léo",
  address: { city: "Paris", zip: "75001" },
};

type Student = {
  readonly name: string;
  readonly address: {
    readonly city: string;
    readonly zip: string;
  };
};

const moveTo = (student:Student, city:string, zip:string) 
:Student => ({
    ...student,
    address: { ...student.address, city, zip }
});


const moved = moveTo(student, "Lyon", "69001");
console.log(student.address.city); // "Paris"
console.log(moved.address.city);   // "Lyon"

/*
Le spread ne fait qu'une copie superficielle (shallow copy) : il copie les
propriétés de premier niveau. La propriété `address` étant un objet, c'est sa
référence qui est copiée, pas l'objet lui-même. Le nouvel étudiant et
l'original pointeraient donc vers le même objet `address`.

Modifier `address.city` sur la copie modifierait aussi l'original :
  student.address.city === "Lyon"  // l'original serait muté
La fonction deviendrait impure (effet de bord sur son argument) et le test
`console.log(student.address.city)` afficherait "Lyon" au lieu de "Paris".

Pour une vraie copie immuable, il faut recopier chaque niveau imbriqué
que l'on modifie, d'où le second spread sur `address`.
*/



//Exercice 1.2

//1.
type product = {readonly id:number, readonly name:string, readonly price:number};

//2.
const produit:product = {id: 2, name: "Ps5", price: 500};

produit.price = 200;
/*
Erreur TypeScript :
51:9 - error TS2540: Cannot assign to 'price' because it is a read-only property.
51 produit.price = 200;
*/

//3.
const config = Object.freeze({ currency: "EUR", vat: { rate: 0.2 } });

//4.
try {
  (config as any).currency = "USD";
} catch (e) {
  console.log(e);
}
console.log(config.currency);
/*
Resultat:
TypeError: Cannot assign to read only property 'currency' of object '#<Object>'
*/

//5.
config.vat.rate = 0.25;
console.log(config.vat.rate); //0.25
/*
Réponse :
Object.freeze est superficiel (shallow) : il ne gèle que le premier niveau
de l'objet. `config` est gelé, donc on ne peut plus modifier `currency` ni
remplacer `vat`. Mais `vat` est lui-même un objet, et seule sa référence est
gelée, pas son contenu. L'objet { rate: 0.2 } n'est pas gelé, donc
`config.vat.rate` reste modifiable.
*/


//Exercice 1.3

//1.
const scores = [12, 18, 7, 15];
const ascending = scores.toSorted((a, b) => a - b);

// 2.
const descending = scores.toSorted((a, b) => b - a);;

console.log(ascending);  // [7, 12, 15, 18]
console.log(descending); // [18, 15, 12, 7]
console.log(scores);     // [12, 18, 7, 15]


//====Partie-2====

/*
1.
  - Lecture de l'horloge : new Date().getDay() dépend d'un état extérieur à
    la fonction (l'heure du système). Le résultat change selon le jour où on
    l'appelle, même avec le même `price`.
  - Écriture dans la console : console.log affiche quelque chose à l'écran,
    ce qui est une action visible hors de la fonction.
*/


//2.
function finalPrice(price: number, day: number): number {
    const discount = day === 3 ? 0.1 : 0;
    return price * (1 - discount);
}

//3.
function displayPrice(price: number): void {
    const day = new Date().getDay();
    console.log(finalPrice(price, day));
}

//4.
console.log(finalPrice(100, 3)); //90
console.log(finalPrice(100, 1)); //100

/*
Réponse :
finalPrice est pure : son résultat ne dépend que de ses arguments. On peut
donc la tester avec n'importe quel jour (3 pour mercredi, 1 pour lundi...)
et obtenir un résultat toujours identique, quand on veut et sans rien
préparer.

La version d'origine lisait l'horloge elle-même : pour tester la remise du
mercredi, il fallait attendre un mercredi ou simuler la date du système, et
le même test pouvait réussir un jour et échouer le lendemain. De plus,
elle affichait le résultat au lieu de le retourner, donc il fallait
intercepter la console pour vérifier la valeur.

Avec la version séparée, les effets de bord (horloge, affichage) sont
confinés à displayPrice, une fine couche non testée, et toute la logique
est dans la fonction pure.
*/


//====Partie-3====

//Exercice 3.1
function makeGreeting(formula: string): (name: string) => string {
  return function (name: string): string {
    return `${formula} ${name} !`;
  };
}

const hello = makeGreeting("Bonjour");
const evening = makeGreeting("Bonsoir");

console.log(hello("Alice"));  // "Bonjour Alice !"
console.log(evening("Bob"));  // "Bonsoir Bob !"


//Exercice 3.2

function makeCounter() {
  let count = 0; // privée : visible seulement à l'intérieur de makeCounter

  return {
    increment: (): void => {
      count = count + 1;
    },
    reset: (): void => {
      count = 0;
    },
    value: (): number => count,
  };
}

const c = makeCounter();
c.increment();
c.increment();
console.log(c.value()); // 2
c.reset();
console.log(c.value()); // 0

/*
Réponse :
Non. Une fonction pure donne toujours la même sortie pour la même entrée et
n'a aucun effet de bord. increment ne prend aucun argument et ne retourne
rien, mais elle modifie la variable `count` qui est en dehors d'elle (dans la
closure) : c'est un effet de bord (mutation d'un état). De plus, son effet
dépend de l'état précédent : le premier appel fait passer count de 0 à 1,
le deuxième de 1 à 2. Le même appel increment() n'a donc pas toujours le même
résultat.
*/

//====Partie-4====
//Exercice 4.1 : Curryfier

const volume = (length: number, width: number, height: number) =>
  length * width * height;

const volumeC = (length: number) => (width: number) => (height: number): number =>
  length * width * height;

console.log(volumeC(2)(3)(4)); // 24


//Exercice 4.2 : Spécialiser une fonction

//1.
const addVat = (rate: number) => (price: number): number =>
  price * (1 + rate);

//2.
const addVat20 = addVat(0.2);
const addVat55 = addVat(0.055);

console.log(addVat20(100)); // 120
console.log(addVat55(100)); // 105.5


//Exercice 4.3
const between = (min: number) => (max: number) => (x: number): boolean =>
  x >= min && x <= max;

const roundTo = (decimals: number) => (x: number): number => {
  const factor = 10 ** decimals;
  return Math.round(x * factor) / factor;
};

const measures = [8.27, 12.345, 19.99, 25.1, 10.04];

const result = measures
  .filter(between(10)(20))
  .map(roundTo(1));

console.log(result); // [12.3, 20, 10]


//====Partie-5====
//1.
const trim = (s: string): string => s.trim();
const lower = (s: string): string => s.toLowerCase();
const dashes = (s: string): string => s.replace(/\s+/g, "-");

const title = "  Programmation Fonctionnelle  ";

//2.
console.log(dashes(lower(trim(title)))); // "programmation-fonctionnelle"

//3.
const pipe =
  <T>(...fns: Array<(x: T) => T>) =>
  (x: T): T =>
    fns.reduce((acc, f) => f(acc), x);

const slugify = pipe(trim, lower, dashes);
console.log(slugify(title)); // "programmation-fonctionnelle"

//4.
const removeAccents = (s: string): string =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "");

const slugifyAccents = pipe(trim, lower, removeAccents, dashes);
console.log(slugifyAccents("  Évaluation Paresseuse  ")); // "evaluation-paresseuse"

/*
Réponse :
La version avec pipe. Pour ajouter une étape, il suffit d'insérer le nom de la
fonction dans la liste, à l'endroit voulu : pipe(trim, lower, removeAccents,
dashes). Avec l'imbrication, il faut réécrire l'expression en ajoutant un appel
et une parenthèse : dashes(removeAccents(lower(trim(title)))), et la lecture se
fait de l'intérieur vers l'extérieur, donc à l'envers de l'ordre d'exécution
(trim s'exécute en premier mais s'écrit en dernier). Plus il y a d'étapes, plus
c'est source d'erreurs de parenthèses et d'ordre. De plus, pipe produit une
fonction réutilisable (slugify) qu'on peut appliquer à n'importe quel titre,
alors que l'imbrication est liée à une valeur précise (title).
*/

//====Partie-6====
//Exercice 6.1 :

const power = (base: number, exponent: number): number =>
  exponent === 0 ? 1 : base * power(base, exponent - 1);

console.log(power(2, 10)); // 1024
console.log(power(5, 0));  // 1


//Exercice 6.2

const countIf = <T>(list: readonly T[], predicate: (x: T) => boolean): number => {
  if (list.length === 0) return 0;
  const [head, ...tail] = list;
  return (predicate(head) ? 1 : 0) + countIf(tail, predicate);
};

console.log(countIf([3, 8, 12, 5, 20], x => x > 6)); // 3


//Exercice 6.3 : Inverser une chaîne

const reverse = (s: string): string =>
  s === "" ? "" : reverse(s.slice(1)) + s[0];

console.log(reverse("kayak"));  // "kayak"
console.log(reverse("lambda")); // "adbmal"

/*
power(base, exponent)
  - Cas de base : exponent === 0, on retourne 1 (tout nombre puissance 0 vaut 1).
  - Cas récursif : base * power(base, exponent - 1), on se ramène à un
    exposant plus petit d'une unité.

countIf(list, predicate)
  - Cas de base : list.length === 0, on retourne 0 (une liste vide ne contient
    aucun élément qui vérifie la condition).
  - Cas récursif : (predicate(head) ? 1 : 0) + countIf(tail, predicate), on
    traite le premier élément, puis on rappelle la fonction sur le reste de la
    liste, plus courte d'un élément.

reverse(s)
  - Cas de base : s === "", on retourne "" (une chaîne vide est sa propre
    inversion).
  - Cas récursif : reverse(s.slice(1)) + s[0], on inverse tout sauf le premier
    caractère, puis on place ce premier caractère à la fin.
*/


//====Partie-7====
//Exercice 7.1 :

function* multiplesOf(n: number): Generator<number> {
  let k = 1;
  while (true) {
    yield n * k;
    k = k + 1;
  }
}

const gen = multiplesOf(7);
console.log(gen.next().value); // 7
console.log(gen.next().value); // 14
console.log(gen.next().value); // 21


//Exercice 7.2
function* take<T>(iterable: Iterable<T>, n: number): Generator<T> {
  if (n <= 0) return;
  let count = 0;
  for (const value of iterable) {
    yield value;
    count = count + 1;
    if (count >= n) return;
  }
}

const firstFiveMultiplesOf3 = [...take(multiplesOf(3), 5)];
console.log(firstFiveMultiplesOf3); // [3, 6, 9, 12, 15]

/*
Réponse :
Un générateur est paresseux : multiplesOf ne calcule une valeur que lorsqu'on
la lui demande (next()), puis il se met en pause au yield. Sa boucle infinie
n'avance donc que d'un tour par demande.
take ne demande que n valeurs : après la n-ième, il se termine (return) et
n'interroge plus multiplesOf, qui reste en pause pour toujours. Le tableau
est construit en consommant take, qui est fini, et non multiplesOf directement.
La boucle infinie existe seulement "en puissance" : elle ne s'exécute que
tant qu'on continue de demander des valeurs.
Le programme tournerait à l'infini si on consommait multiplesOf en entier,
par exemple avec [...multiplesOf(3)].
*/


//====Partie-8====
//Exercice 8.1 : Formes géométriques

type Shape =
  | { readonly kind: "circle"; readonly radius: number }
  | { readonly kind: "rectangle"; readonly width: number; readonly height: number }
  | { readonly kind: "triangle"; readonly base: number; readonly height: number };

const assertNever = (x: never): never => {
  throw new Error(`Cas non géré : ${JSON.stringify(x)}`);
};

const area = (shape: Shape): number => {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return (shape.base * shape.height) / 2;
    default:
      return assertNever(shape);
  }
};

console.log(area({ kind: "rectangle", width: 4, height: 5 })); // 20
console.log(area({ kind: "triangle", base: 6, height: 3 }));   // 9


//Exercice 8.2 :

console.log(area({ kind: "square", side: 4 })); // 16

/*
Erreur TypeScript obtenue après l'ajout de "square" au type Shape,
avant de modifier area :
error TS2345: Argument of type '{ readonly kind: "square"; readonly side: number; }'
is not assignable to parameter of type 'never'.

Correction : ajout du cas `case "square": return shape.side ** 2;` dans area.
*/


/*
Réponse :
assertNever sert à garantir que le switch traite tous les cas possibles
(exhaustivité). Dans le default, TypeScript a éliminé tous les cas déjà
traités, donc `shape` devrait avoir le type `never` (aucune valeur possible).
Si on ajoute un nouveau cas au type Shape sans mettre à jour area, `shape`
n'est plus de type never dans le default : l'appel assertNever(shape) ne
compile plus, et l'erreur nous signale à la compilation le cas oublié.
À l'exécution, si une valeur invalide arrivait quand même (par exemple via
`as any`), assertNever lève une erreur au lieu de renvoyer un résultat faux
sans rien dire.
*/


//====Partie-9====
const catalog: readonly Product[] = [
  { id: 1, name: "Clavier", price: 49 },
  { id: 2, name: "Souris", price: 25 },
  { id: 3, name: "Écran", price: 189 },
];

//Exercice 9.1 :

//1.
type Option<T> =
  | { readonly kind: "some"; readonly value: T }
  | { readonly kind: "none" };

const some = <T>(value: T): Option<T> => ({ kind: "some", value });
const none: Option<never> = { kind: "none" };

//2.
const findProduct = (id: number): Option<Product> => {
  const found = catalog.find(p => p.id === id);
  return found === undefined ? none : some(found);
};

//3.
const describe = (id: number): string => {
  const result = findProduct(id);
  return result.kind === "some"
    ? `${result.value.name} : ${result.value.price} €`
    : `Produit ${id} introuvable`;
};

console.log(describe(2));  // "Souris : 25 €"
console.log(describe(42)); // "Produit 42 introuvable"

/*
Erreur TypeScript :
error TS2339: Property 'value' does not exist on type 'Option<Product>'.
  Property 'value' does not exist on type '{ readonly kind: "none"; }'.

Réponse :
Option<Product> est soit "some" (avec une propriété value), soit "none" (sans
value). TypeScript refuse d'accéder à `value` tant qu'on n'a pas vérifié, avec
un test sur `kind`, qu'on est dans le cas "some". C'est une bonne chose car
l'oubli du cas "produit introuvable" est détecté à la compilation, et non pas
par un crash en production (du genre "Cannot read properties of undefined").
Le type oblige à traiter explicitement l'absence de valeur.
*/

//Exercice 9.2

type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

const withdraw = (balance: number, amount: number): Result<number, string> => {
  if (amount <= 0) return { ok: false, error: "Montant invalide" };
  if (amount > balance) return { ok: false, error: "Solde insuffisant" };
  return { ok: true, value: balance - amount };
};

console.log(withdraw(100, 30));  // { ok: true, value: 70 }
console.log(withdraw(100, -5));  // { ok: false, error: "Montant invalide" }
console.log(withdraw(100, 150)); // { ok: false, error: "Solde insuffisant" }

// Affichage selon le résultat
const showWithdraw = (res: Result<number, string>): string =>
  res.ok ? `Nouveau solde : ${res.value} €` : `Erreur : ${res.error}`;

console.log(showWithdraw(withdraw(100, 30)));  // "Nouveau solde : 70 €"
console.log(showWithdraw(withdraw(100, 150))); // "Erreur : Solde insuffisant"

/*
- Chercher un utilisateur par son e-mail : Option.
  Il n'y a qu'un seul "échec" possible : l'utilisateur n'existe pas. Son
  absence est une situation normale, et il n'y a aucune explication à
  transmettre. On a soit un utilisateur, soit rien.

- Convertir une saisie utilisateur en date : Result.
  La conversion peut échouer pour plusieurs raisons différentes (format
  incorrect, date inexistante comme le 31/02, champ vide...). Il faut donc
  porter la raison de l'échec pour pouvoir afficher un message précis à
  l'utilisateur, ce que Result permet avec son champ error.

- Lire le premier élément d'une liste : Option.
  Le seul échec possible est que la liste soit vide. Il n'y a pas de raison
  à expliquer : soit il y a un premier élément, soit il n'y en a pas.

Règle : Option quand on veut juste savoir "il y a une valeur ou non", Result
quand on veut savoir "pourquoi ça a échoué".
*/


//====Partie-Bonus====
type CartLine = { readonly productId: number; readonly quantity: number };

const cart: readonly CartLine[] = [
  { productId: 1, quantity: 2 },
  { productId: 3, quantity: 1 },
  { productId: 7, quantity: 1 }, // produit inexistant
];

//1.

// Total d'une ligne : Option, car le produit peut ne pas exister
const lineTotal = (line: CartLine): Option<number> => {
  const product = findProduct(line.productId);
  return product.kind === "some"
    ? some(product.value.price * line.quantity)
    : none;
};

// Garde de type : ne garde que les cas "some"
const isSome = <T>(o: Option<T>): o is Extract<Option<T>, { kind: "some" }> =>
  o.kind === "some";

const cartTotal = (lines: readonly CartLine[]): number =>
  lines
    .map(lineTotal)
    .filter(isSome)
    .reduce((sum, o) => sum + o.value, 0);

const total = cartTotal(cart);
console.log(total); // 287

//2.
const round2 = (x: number): number => Math.round(x * 100) / 100;

const applyPromo = (total: number, code: string): Result<number, string> => {
  switch (code) {
    case "MOINS10":
      return { ok: true, value: round2(total * 0.9) };
    case "MOINS20":
      return total > 200
        ? { ok: true, value: round2(total * 0.8) }
        : { ok: false, error: "Total insuffisant pour MOINS20" };
    default:
      return { ok: false, error: "Code inconnu" };
  }
};

//3.
const showTotal = (res: Result<number, string>): string =>
  res.ok ? `Total final : ${res.value} €` : `Erreur : ${res.error}`;

console.log(applyPromo(total, "MOINS10")); // { ok: true, value: 258.3 }
console.log(applyPromo(total, "MOINS20")); // { ok: true, value: 229.6 }
console.log(applyPromo(total, "PROMO"));   // { ok: false, error: "Code inconnu" }

["MOINS10", "MOINS20", "PROMO"].forEach(code =>
  console.log(`${code} → ${showTotal(applyPromo(total, code))}`)
);
// MOINS10 → Total final : 258.3 €
// MOINS20 → Total final : 229.6 €
// PROMO → Erreur : Code inconnu