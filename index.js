import csv from "jquery-csv";
import nspell from "nspell";

const en_aff = await (await fetch("data/dicts/en_US.aff")).text();
const en_dic = await (await fetch("data/dicts/en_US.dic")).text();
const es_aff = await (await fetch("data/dicts/es_ES.aff")).text();
const es_dic = await (await fetch("data/dicts/es_ES.dic")).text();
const fr_aff = await (await fetch("data/dicts/fr.aff")).text();
const fr_dic = await (await fetch("data/dicts/fr.dic")).text();

const EnglishDict = nspell(en_aff, en_dic);
const SpanishDict = nspell(es_aff, es_dic);
const FrenchDict = nspell(fr_aff, fr_dic);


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
    let upperBound = 2000;

    let PNWNumber = size/3;
    let PNWIndexes = [];

   fetch(`data/${language}_frequency_list.csv`)
        .then(response => response.text())
        .then(csvText => {
            let frequencyList = csv.toObjects(csvText);
            PNWIndexes = getUniqueRandoms(size, lowerBound, upperBound-1);
            for (let x=0; x < size; x++){
                testWords[x] = frequencyList[PNWIndexes[x]].ngram;
            }
            console.log(testWords);
            console.log(testWords[0] + ": " + SpanishDict.correct(testWords[0]));
            })
        .catch(err => console.log(err))


    // todoList.push(todo);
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
