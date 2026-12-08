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
    readonly zip: number;
  };
};

const moveTo = (student:Student, city:string, zip:number) 
:student => ({
    ...student
    adress: return student{ ...student.adress,city,zip }
})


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