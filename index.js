import csv from "jquery-csv";
import nspell from "nspell";

const textarea = document.querySelector('textarea');
const generateButton = document.getElementById('generateButton');
const todoContainer = document.querySelector('.todoContainer');

let testWords = [];

generateButton.addEventListener('click', generate);

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getUniqueRandoms(count, min, max){
    const uniqueNumbers = new Set();
    
    while (uniqueNumbers.size < count) {
    const randomNum = Math.floor(Math.random() * (max - min + 1)) + min;
    uniqueNumbers.add(randomNum);
    }

    return Array.from(uniqueNumbers);
}

function generate() {
    let size = 5;
    let language = "Spanish";
    let lowerBound = 0;
    let upperBound = 100;

    let PNWNumber = size/3;

   fetch(`data/${language}_frequency_list.csv`)
        .then(response => response.text())
        .then(csvText => {
            let frequencyList = csv.toObjects(csvText);
            let randomIndexes = getUniqueRandoms(size, lowerBound, upperBound-1);
            for (let x=0; x < size; x++){
                testWords[x] = frequencyList[randomIndexes[x]].ngram;
            }
            console.log(testWords);
            })
        .catch(err => console.log(err))


    // todoList.push(todo);
    console.log("generated");
    // textarea.value = '';
    // updateUI();

    // alert("TEST");
}

function updateUI(){
    let newInnerHTML = '';

    todoList.forEach((todoElement, todoIndex) => {
        newInnerHTML += `
        <div class="todo">
                <p>${todoElement}</p>
                <div class="buttonContainer">
                    <button class="iconButton" onclick="editTodo(${todoIndex})">
                        <i class="fa-solid fa-pen-to-square"></i> 
                    </button>
                    <button class="iconButton" onclick="deleteTodo(${todoIndex})">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </div>
        `
    })
    todoContainer.innerHTML = newInnerHTML;
}
