let wordList = [];
let answerList = [];

Promise.all([
    fetch("words.txt").then(response => response.text()),
    fetch("answers.txt").then(response => response.text())
]).then(([wordsData, answersData]) => {
    wordList = wordsData.split(/\r?\n/).map(w => w.trim()).filter(Boolean);
    answerList = answersData.split(/\r?\n/).map(w => w.trim()).filter(Boolean);

    console.log("Valid words:", wordList.length);
    console.log("Possible answers:", answerList.length);
}).catch(error => {
    console.error("Failed to load word lists:", error);
});

const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEF";

function encrypt(word) {
    let encrypted = "";
    let keys = "";
    let used = [];

    for (let i = 0; i < 5; i++) {
        let number = word.charCodeAt(i) - 97;
        let key, result;

        do {
            key = Math.floor(Math.random() * 32);
            result = number ^ key;
        } while (used.includes(result));

        used.push(result);

        encrypted += alphabet[result];
        keys += alphabet[key];
    }

    return encrypted + keys;
}

function decrypt(code) {
    let word = "";

    for (let i = 0; i < 5; i++) {
        let encryptedNumber = alphabet.indexOf(code[i]);
        let key = alphabet.indexOf(code[i + 5]);

        let number = encryptedNumber ^ key;
        word += String.fromCharCode(number + 97);
    }

    return word;
}

const HomeScreen = document.getElementById("HomeScreenPopUp");
const UnlimitedScreen = document.getElementById("UnlimitedScreenPopUp");
const EndPopUp = document.getElementById("UnlimitedEndPopUp");

const SendFriendScreen = document.getElementById("SendFriendScreen");
const EnterCodeScreen = document.getElementById("EnterCodeScreen");

const ChallengeWordInput = document.getElementById("ChallengeWordInput");
const ChallengeWordError = document.getElementById("ChallengeWordError");
const GeneratedCodeSection = document.getElementById("GeneratedCodeSection");

const ChallengeCode = document.getElementById("ChallengeCode");
const ChallengeInput = document.getElementById("ChallengeInput");
const CodeError = document.getElementById("CodeError");

const UnlimitedAnswer = document.getElementById("UnlimitedAnswer");
const UnlimitedResult = document.getElementById("UnlimitedResult");
const GuessInput = document.getElementById("GuessInput");

const grid = document.getElementById("GameGrid");


for (let i = 0; i < 30; i++) {
    const box = document.createElement("div");
    box.classList.add("GridBox");
    grid.appendChild(box);
}

const boxes = document.querySelectorAll(".GridBox");


let answer = "";
let guessPlaintext = "";
let guessesUsed = 0;
let greens = 0;
let gameOver = false;

let currentChallengeCode = "";

function page(destination) {

    HomeScreen.style.display = "none";
    UnlimitedScreen.style.display = "none";
    EndPopUp.style.display = "none";
    SendFriendScreen.style.display = "none";
    EnterCodeScreen.style.display = "none";

    if (destination == "home") {
        HomeScreen.style.display = "flex";
    }

    if (destination == "unlimited") {
        if (answerList.length == 0) return;

        reset();
        UnlimitedScreen.style.display = "flex";
    }

    if (destination == "sendFriend") {
        if (wordList.length == 0) return;

        ChallengeWordInput.value = "";
        ChallengeWordError.textContent = "";
        GeneratedCodeSection.style.display = "none";

        SendFriendScreen.style.display = "flex";
    }

    if (destination == "enterCode") {
        ChallengeInput.value = "";
        CodeError.textContent = "";

        EnterCodeScreen.style.display = "flex";
    }
}

function generateChallenge() {

    let word = ChallengeWordInput.value.trim().toLowerCase();

    if (word.length != 5 || !/^[a-z]{5}$/.test(word)) {
        ChallengeWordError.textContent = "Enter exactly 5 letters.";
        GeneratedCodeSection.style.display = "none";
        return;
    }

    if (!wordList.includes(word)) {
        ChallengeWordError.textContent = "That isn't a valid word.";
        GeneratedCodeSection.style.display = "none";
        return;
    }

    currentChallengeCode = encrypt(word);

    ChallengeCode.textContent = currentChallengeCode;
    ChallengeWordError.textContent = "";

    GeneratedCodeSection.style.display = "flex";

    console.log("Challenge answer:", word);
    console.log("Challenge code:", currentChallengeCode);
}


async function copyCode() {

    if (!currentChallengeCode) return;

    const button = document.getElementById("CopyCodeButton");

    try {
        await navigator.clipboard.writeText(currentChallengeCode);

        button.textContent = "Copied!";

        setTimeout(() => {
            button.textContent = "Copy Code";
        }, 1500);

    } catch (error) {
        button.textContent = "Copy failed";
        console.error("Clipboard error:", error);
    }
}

function joinChallenge() {

    let code = ChallengeInput.value.trim();

    if (code.length != 10) {
        CodeError.textContent = "Code must be 10 characters.";
        return;
    }

    if ([...code].some(char => !alphabet.includes(char))) {
        CodeError.textContent = "Invalid challenge code.";
        return;
    }

    let decodedWord = decrypt(code);

    if (!/^[a-z]{5}$/.test(decodedWord) || !wordList.includes(decodedWord)) {
        CodeError.textContent = "Invalid challenge code.";
        return;
    }

    reset(decodedWord);

    EnterCodeScreen.style.display = "none";
    UnlimitedScreen.style.display = "flex";

    console.log("Joined challenge:", decodedWord);
}

function reset(newAnswer = null) {

    guessesUsed = 0;
    greens = 0;
    guessPlaintext = "";
    gameOver = false;

    answer = newAnswer || answerList[
        Math.floor(Math.random() * answerList.length)
    ];

    boxes.forEach(box => {
        box.textContent = "";
        box.style.backgroundColor = "";
    });

    GuessInput.value = "";
    GuessInput.placeholder = "Enter your guess";

    EndPopUp.style.display = "none";

    console.log("New answer:", answer);
}

function checkColors() {

    let remaining = answer.split("");
    let rowStart = 5 * guessesUsed;

    for (let i = 0; i < 5; i++) {

        if (guessPlaintext[i] == answer[i]) {

            boxes[rowStart + i].style.backgroundColor = "#4BC074";

            remaining[i] = null;
            greens++;
        }
    }

    for (let i = 0; i < 5; i++) {

        if (guessPlaintext[i] == answer[i]) {
            continue;
        }

        let matchIndex = remaining.indexOf(guessPlaintext[i]);

        if (matchIndex != -1) {

            boxes[rowStart + i].style.backgroundColor = "#ffc800";

            remaining[matchIndex] = null;

        } else {

            boxes[rowStart + i].style.backgroundColor = "#686868";
        }
    }
}

function openEndPopUp(Win) {

    EndPopUp.style.display = "flex";

    UnlimitedAnswer.textContent = "The word was " + answer;

    if (Win == true) {
        UnlimitedResult.textContent = "You Won!";
    } else {
        UnlimitedResult.textContent = "You Lost";
    }
}

function guess() {

    if (gameOver || !answer) return;

    let guess = GuessInput.value;
    guessPlaintext = guess.trim().toLowerCase();

    if (guessPlaintext.length != 5) {

        GuessInput.value = "";
        GuessInput.placeholder = "Guesses must be 5 letters";
        return;
    }

    if (!wordList.includes(guessPlaintext)) {

        GuessInput.value = "";
        GuessInput.placeholder = "Guess is not a valid word";
        return;
    }

    // Display letters in grid

    for (let i = 0; i < 5; i++) {
        boxes[5 * guessesUsed + i].textContent =
            guessPlaintext[i].toUpperCase();
    }

    // Check colors

    greens = 0;
    checkColors();

    guessesUsed++;

    // Check win

    if (greens == 5) {

        gameOver = true;
        openEndPopUp(true);

    } else if (guessesUsed >= 6) {

        gameOver = true;
        openEndPopUp(false);
    }

    GuessInput.value = "";
    GuessInput.placeholder = "Enter your next guess";
}