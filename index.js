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

const quizParametersForm = document.getElementById('quizParametersForm');
const quizContainer = document.querySelector('.quizContainer');

let quizWords = [];
quizParametersForm.addEventListener('submit', (event) =>
{
    event.preventDefault();
    const input = new FormData(quizParametersForm);
    const language = input.get('languageSelect');
    const size = input.get('sizeSelect');
    const range = input.get('rangeSelect');
    let lowerBound=0;
    let upperBound=0;
    switch (range){
        case "0-1":
            lowerBound = 0;
            upperBound = 1000;
            break;
        case "1-2":
            lowerBound = 1000;
            upperBound = 2000;
            break;
        case "2-3":
            lowerBound = 2000;
            upperBound = 3000;
            break;
        case "0-8":
            lowerBound = 0;
            upperBound = 8000;
            break;
        case "5-8":
            lowerBound = 5000;
            upperBound = 8000;
            break;
        default:
            lowerBound = 0;
            upperBound = 1000;
            break;
    }
    accessCSVAndGenerateWords(language, size, upperBound, lowerBound);
});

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

function accessCSVAndGenerateWords(language, size, upperBound, lowerBound) {
    let wordIndexes = []
    fetch(`data/${language}_frequency_list.csv`)
        .then(response => response.text())
        .then(csvText => {
            let frequencyList = csv.toObjects(csvText);
            wordIndexes = getUniqueRandoms(size, lowerBound, upperBound-1);
            for (let x=0; x < size; x++){
                quizWords[x] = frequencyList[wordIndexes[x]].ngram;
            }
            // generatePNWs();
            })
        .catch(err => console.log(err))
}

function generatePNWs(){
    let PNWPercentage = Math.random() * (0.4 - 0.2) + 0.2;
    let PNWCount = Math.ceil(quizWords.length*PNWPercentage);
    let PNWIndexes = getUniqueRandoms(PNWCount, 0, quizWords.length-1)
    console.log(PNWIndexes)
    for (let a=0;a<PNWCount;a++){ // iterate through all PNW indexes (words in array to be changed)
        let PNW = quizWords[PNWIndexes[a]];
        for (let b=0;b<PNW.length;b++){ // iterate through chars of word to be changed
            let changeCount = getRandomInt(1,3); // decide whether to change 1 or 2 characters (weighted towards 1)
            if (changeCount < 3) { // change 1 char
                
            } else{ // change 2 chars

            }
        }
        quizWords[PNWIndexes[a]];
    }
    console.log(quizWords);
    // updateUI();
}

function swapCharacter(character){ //if vowel, change to other vowel, if consonant change to other consonant, if else (accented) return 0.
    let vowelCodeList = [97, 101, 105, 111, 117];
    let consonantCodeList = [98,99,100,102,103,104,106,107,108,109,110,112,113,114,115,116,118,119,121] // minus x and z
    if (character.charCodeAt(0) == 97 || character.charCodeAt(0) == 101 || character.charCodeAt(0) == 105 || character.charCodeAt(0) == 111 || character.charCodeAt(0) == 117){
        for (let x=0;x<vowelCodeList.length;x++){ // remove passed character from vowel list
            if (vowelCodeList[x] == character.charCodeAt(0)){
                vowelCodeList.splice(x,1)
            }
        }
        let randomIndex = getRandomInt(0, vowelCodeList.length-1); //find random vowel from changed list.
        return String.fromCharCode(vowelCodeList[randomIndex]);
    } else if (character.charCodeAt(0) > 97 && character.charCodeAt(0) < 123){ // consonants
        for (let x=0;x<consonantCodeList.length;x++){
            if (consonantCodeList[x] == character.charCodeAt(0)){
                consonantCodeList.splice(x,1)
            }
        }
        let randomIndex = getRandomInt(0, consonantCodeList.length-1);
        return String.fromCharCode(consonantCodeList[randomIndex]);
    } else{
        return 0;
    }
}

function updateUI(){
    let newInnerHTML = '';

    quizWords.forEach((word, index) => {
        newInnerHTML += `
        <div class="">
                <p></p>
                <div class="buttonContainer">
                    <button class="iconButton">
                        <i class="fa-solid fa-pen-to-square"></i> 
                    </button>
                    <button class="iconButton">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </div>
        `
    })
    quizContainer.innerHTML = newInnerHTML;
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