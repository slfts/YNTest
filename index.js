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
            generatePNWs();
            })
        .catch(err => console.log(err))
}

function generatePNWs(){
    let PNWPercentage = Math.random() * (0.4 - 0.2) + 0.2;
    let PNWCount = Math.ceil(quizWords.length*PNWPercentage);
    let PNWIndexes = getUniqueRandoms(PNWCount, 0, quizWords.length-1)
    for (let a=0;a<PNWCount;a++){ // iterate through all PNW indexes (words in array to be changed)
        let PNW = quizWords[PNWIndexes[a]];
        quizWords[PNWIndexes[a]] = createPNW(PNW, 1);
    }
    console.log(quizWords);
    // updateUI();
}

function swapCharacter(wordArray, index){ //if vowel, change to other vowel, if consonant change to other consonant, if else (accented) return 0.
    let checkAdjacents = false;
    let character = wordArray[index];
    let vowelCodeList = [97, 105, 117, 101, 111]; // a, i, u, o, e
    let consonantCodeList = [98,99,100,103,107,112,116,102,104,106,108,109,110,114,115,118,119,121] // plosives at front minus q, x and z
    let plosiveConsonantCodeList = [98,99,100,103,107,112,116] // b, c, d, g, k, p, t (minus q and x)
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
        for (let x=0;x<plosiveConsonantCodeList.length;x++){
            if (wordArray[index-1]?.charCodeAt(0) == plosiveConsonantCodeList[x] || wordArray[index+1]?.charCodeAt(0) == plosiveConsonantCodeList[x]){
                consonantCodeList.splice(0,7)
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

function createPNW(word, recurseTimes){
    console.log('word is: ' + word);
    let scrambledIndexes = getUniqueRandoms(word.length, 0, word.length-1); // scramble indexes of word to randomise which char is changed
    let changeCount = getRandomInt(1,3); // decide whether to change 1 or 2 characters (weighted towards 1)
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
                b = 0;
            }
        }
    }
    console.log("!!!!!!final word is: " + word);
    recurseTimes--;
    if (recurseTimes > 0){
        createPNW(word, recurseTimes)
    } else{
        return word;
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