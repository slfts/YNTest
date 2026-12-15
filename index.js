import csv from "jquery-csv";
import nspell from "nspell";

const en_US_aff = await (await fetch("data/dicts/en_US.aff")).text();
const en_US_dic = await (await fetch("data/dicts/en_US.dic")).text();
const en_GB_aff = await (await fetch("data/dicts/en_GB.aff")).text();
const en_GB_dic = await (await fetch("data/dicts/en_GB.dic")).text();
const es_aff = await (await fetch("data/dicts/es_ANY.aff")).text();
const es_dic = await (await fetch("data/dicts/es_ANY.dic")).text();
const fr_aff = await (await fetch("data/dicts/fr.aff")).text();
const fr_dic = await (await fetch("data/dicts/fr.dic")).text();

const EnglishUSDict = nspell(en_US_aff, en_US_dic);
const EnglishGBDict = nspell(en_GB_aff, en_GB_dic);
const SpanishDict = nspell(es_aff, es_dic);
const FrenchDict = nspell(fr_aff, fr_dic);


const generateButton = document.getElementById('generateButton');
const todoContainer = document.querySelector('.todoContainer');


let testWords = [];

generateButton.addEventListener('click', accessCSVAndGenerate);

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function testFrequencyListItemsInDict(frequencyList){
    let exists = true;
    for (let x=0;x<frequencyList.length;x++){
        let test = FrenchDict.correct(frequencyList[x].ngram);
        if (!test){
            exists = false;
            console.log('BREAKING ON: ' + frequencyList[x].ngram);
        }
    }
    console.log('CHECK IS: ' + exists)
}

function getUniqueRandoms(count, min, max){
    const uniqueNumbers = new Set();
    
    while (uniqueNumbers.size < count) {
    const randomNum = Math.floor(Math.random() * (max - min + 1)) + min;
    uniqueNumbers.add(randomNum);
    }

    return Array.from(uniqueNumbers);
}

function accessCSVAndGenerate() {
    let size = 6;
    let language = "French";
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
            generateYesNoTest();
            })
        .catch(err => console.log(err))
}

function generateYesNoTest(){
    console.log(testWords);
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
