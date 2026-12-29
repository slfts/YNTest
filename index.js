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
const quizTable = document.querySelector('.quizTable');
const quizCheckContainer = document.querySelector('.quizCheckContainer');

let quizWords = [];
let quizAnswers = [];
let quizInput = [];
let language, size, upperBound, lowerBound;
quizParametersForm.addEventListener('submit', (event) =>
{
    event.preventDefault();
    const input = new FormData(quizParametersForm);
    language = input.get('languageSelect');
    size = input.get('sizeSelect');
    const range = input.get('rangeSelect');
    lowerBound=0;
    upperBound=0;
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
            // testFrequencyListItemsInDict(frequencyList);
            generatePNWs();
            })
        .catch(err => console.log(err))
}

function generatePNWs(){
    let PNWPercentage = Math.random() * (0.4 - 0.25) + 0.25; // percentage of words that are fake is between 0.40 and 0.25
    let PNWCount = Math.ceil(quizWords.length*PNWPercentage);
    let PNWIndexes = getUniqueRandoms(PNWCount, 0, quizWords.length-1)

    quizAnswers = Array.from({ length: size }, () => (true)); // set all vals to true
    quizInput = Array.from({ length: size }, () => (false)); // set all vals to false (if question unanswered, assume false)

    let changeCount = getRandomInt(1,3); // decide whether to change 1 or 2 characters (weighted towards 1)
    for (let a=0;a<PNWCount;a++){ // iterate through all PNW indexes (words in array to be changed)
        let PNW = quizWords[PNWIndexes[a]];
        if (PNW.length < 7){
            quizWords[PNWIndexes[a]] = createPNW(PNW, 1);
        } else {
            quizWords[PNWIndexes[a]] = createPNW(PNW, 2);
        }
        quizAnswers[PNWIndexes[a]] = false;
    }
    console.log(quizWords);
    console.log(quizAnswers);
    updateUI();
}

function createPNW(word, recurseTimes){
    if (recurseTimes == 0){ //base case
        return word;
    }
    console.log('word is: ' + word);
    let scrambledIndexes = getUniqueRandoms(word.length, 0, word.length-1); // scramble indexes of word to randomise which char is changed
    for (let b=0;b<scrambledIndexes.length;b++){ // iterate through scrambled indexes of word to be changed
        let newWord = word.split('');
        if (swapCharacter(newWord, scrambledIndexes[b]) == 0){ // if current char is accented, skip to next one
            continue;
        }
        newWord[scrambledIndexes[b]] = swapCharacter(newWord, scrambledIndexes[b]);
        newWord = newWord.join('');
        if (!checkDict(newWord)){ // word does not exist in dictionary, thus PNW creation is successful so break loop.
            word = newWord;
            break;
        } else{ // word still exists, so iterate and try again.
            console.log("word still exists, reset loop...");
            if (b == scrambledIndexes.length-1){ // base case, if end of word reached reset indexes/pointer and try again
                scrambledIndexes = getUniqueRandoms(word.length, 0, word.length-1);
                b = -1;
            }
        }
    }
    console.log("!!!!!!final word is: " + word);
    return createPNW(word, recurseTimes-1);
}

function swapCharacter(wordArray, index){ //if vowel, change to other vowel, if consonant change to other consonant, if else (accented) return 0.
    let checkAdjacents = false;
    let character = wordArray[index];
    let vowelCodeList = [97, 105, 117, 101, 111]; // a, i, u, o, e
    let consonantCodeList = [98,99,100,103,106,107,112,116,102,104,108,109,110,114,115,118,119,121] // j and plosives at front minus q, x and z
    let notAdjacentConsonantCodeList = [98,99,100,103,106,107,112,116] // b, c, d, g, j, k, p, t (minus q and x)
    //remove w if no the first letter:
    if (index != 0){
        consonantCodeList.splice(16, 1);
    }
    if (character.charCodeAt(0) == 97 || character.charCodeAt(0) == 101 || character.charCodeAt(0) == 105 || character.charCodeAt(0) == 111 || character.charCodeAt(0) == 117){        
        for (let x=0;x<vowelCodeList.length;x++){ // remove passed character from vowel list
            if ((x<3) && (wordArray[index-1]?.charCodeAt(0) == vowelCodeList[x] || wordArray[index+1]?.charCodeAt(0) == vowelCodeList[x])){
                vowelCodeList.splice(x,1) // if adjacents are u, a, or i remove them from list to prevent aa, ii, uu sequences.
                x--;
            } else if (vowelCodeList[x] == character.charCodeAt(0)){
                vowelCodeList.splice(x,1)
                x--;
            }
        }
        let randomIndex = getRandomInt(0, vowelCodeList.length-1); //find random vowel from changed list.
        return String.fromCharCode(vowelCodeList[randomIndex]);
    } 
    else if (character.charCodeAt(0) > 97 && character.charCodeAt(0) < 123){ // consonants
        for (let x=0;x<notAdjacentConsonantCodeList.length;x++){
            if (wordArray[index-1]?.charCodeAt(0) == notAdjacentConsonantCodeList[x] || wordArray[index+1]?.charCodeAt(0) == notAdjacentConsonantCodeList[x]){
                consonantCodeList.splice(0,8) // if either adjacent is in the blacklist, remove from pool of consonants
                break;
            }
        }
        for (let x=0;x<consonantCodeList.length;x++){ // remove passed char from consonant list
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

function checkDict(word){
    switch (language){
        case "English":
            return EnglishUSDict.correct(word)||EnglishGBDict.correct(word);
        case "Spanish":
            return SpanishDict.correct(word);
        case "French":
            return FrenchDict.correct(word);
        default:
            return false;
    }
}

function updateUI(){
    let newInnerHTML = '';
    let count = 0;
    for (let x=0;x<size/3;x++){
        newInnerHTML += `<tr>`;
        for (let x=0;x<3;x++){
            newInnerHTML += `
            <td class="quizQuestionCell">
                    <div class="quizRow">
                        <p class="quizWord">${quizWords[count]}</p>
                        <div class="buttonContainer">
                            <button class="iconButtonTrue" onclick="inputAnswer(true, ${count})">
                                <i class="fa-regular fa-circle-check"></i>
                            </button>
                            <button class="iconButtonFalse" onclick="inputAnswer(false, ${count})">
                                <i class="fa-regular fa-circle-xmark"></i>
                            </button>
                        </div>
                    </div>
            </td>`
            count++;
        }
        newInnerHTML += `</tr>`;
    }
    quizTable.innerHTML = newInnerHTML;
    quizCheckContainer.innerHTML = `
    <button class="checkButton" onclick="checkAnswers()">
        <p>Check</p>
    </button>`;
    
}

function inputAnswer(answer, index){
    quizInput[index] = answer;
    console.log(quizInput);
}
window.inputAnswer = inputAnswer;

function checkAnswers(){
    let quizResults = []; // true if answer correct
    let RYCount = 0; // real word marked as true (correct)
    let INCount = 0; // imaginary word marked as false (correct)
    let IYCount = 0; // imaginary word marked as true (incorrect)
    let RNCount = 0; // real word marked as false (incorrect)
    let numberCorrect = 0;
    for (let x=0;x<quizAnswers.length;x++){
        if (quizInput[x] == true && quizAnswers[x] == true){ // CORRECT: RY case, real word marked as real
            RYCount++;
            numberCorrect++;
            quizResults[x] = true;
        } else if(quizInput[x] == false && quizAnswers[x] == false){ // CORRECT: IN case, fake word marked as fake
            INCount++;
            numberCorrect++;
            quizResults[x] = true;
        }else if (quizInput[x] == true && quizAnswers[x] == false){ // INCORRECT: IY (false alarm) case, fake word marked as real
            IYCount++;
            quizResults[x] = false;
        } else if (quizInput[x] == false && quizAnswers[x] == true){ // INCORRECT: RN case, real word marked as fake
            RNCount++;
            quizResults[x] = false;
        }
    }
    alert("RESULT: " + numberCorrect + "/" + quizAnswers.length)
}
window.checkAnswers = checkAnswers;

function testFrequencyListItemsInDict(frequencyList){
    let exists = true;
    for (let x=0;x<frequencyList.length;x++){
        let test = checkDict(frequencyList[x].ngram);
        if (!test){
            exists = false;
            console.log('BREAKING ON: ' + frequencyList[x].ngram);
        }
    }
    console.log('CHECK IS: ' + exists)
}