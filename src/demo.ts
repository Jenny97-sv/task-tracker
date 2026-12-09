const taskTitle:string = "Yo!";
console.log(taskTitle);

/* 
    +
    -
    *
    /
    % Rest/remainer 10 % 3 = 1
    ** potens 2**3 upphöjt 2*2*2 = 8
*/

// const taskTitle1 = "Learn TypeScript";
// const taskTitle2 = "Practice CSS";
// const taskTitle3 = "Learn Git";

// console.log(taskTitle1);
// console.log(taskTitle2);
// console.log(taskTitle3);

// const taskTitles:string[] = ["Learn TypeScript", "Practice CSS", "Learn Git"];
// taskTitles.forEach((element) => {
//     console.log(element);
// });

// const tasks:string[] = [
//     "Learn TypeScript", 
//     "Practice CSS", 
//     "Learn Git"
// ]
// console.log(tasks);

// const priorities = [1,2,3];
let completed = ["1", "2", "3"];
console.log(completed);
completed.push("4");
console.log(completed);
completed.pop();
console.log(completed);
completed.shift();
console.log(completed);
completed.unshift("5");
completed.unshift("6");
completed.unshift("7");
console.log(completed);
completed.splice(3,1);
console.log(completed);
const complete = completed.splice(3, 1, "8");
console.log("Completed = " + completed);
console.log("Complete = " + complete);

for (const c of completed)
{
    console.log(c);
}

let original = 10;
let copy = original;

let originals = [0,1,2,3,4,5,6,7,8,9];
let copies = [...originals];

originals[3] = 30;
copies[4] = 20;

console.log(originals);
console.log(copies);

const frontend = ["HTML", "CSS"];
const programming = ["JS", "TS"];

const subjects = [...frontend, ...programming];
console.log(subjects);